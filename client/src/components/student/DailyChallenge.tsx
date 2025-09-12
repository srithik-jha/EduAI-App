import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trophy, Star, Clock, Target, Zap, BookOpen, Puzzle, PenTool, Calculator, TestTube, Globe, MapPin, History, Brain, Award, Coins, Play, Beaker } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DailyChallengeProps {
  studentId: string;
}

interface Challenge {
  id: number;
  challengeId: number;
  title: string;
  description: string;
  instructions: string;
  challengeType: string;
  content: any;
  status: 'pending' | 'completed' | 'expired';
  rewardCoins: number;
  estimatedTime: string;
  difficulty: 'easy' | 'medium' | 'hard';
  subject: string;
  gradeLevel: string;
  learningObjectives: string[];
}

const challengeIcons = {
  math_equation_sprint: Calculator,
  science_experiment_quiz: Beaker,
  ela_story_builder: PenTool,
  social_studies_map_quest: Globe,
  math_geometry_challenge: Calculator,
  science_hypothesis_tester: Brain,
  ela_vocabulary_match: BookOpen,
  social_studies_timeline_sort: History,
  math_word_problem_solver: Calculator,
  science_lab_simulation: Beaker
};

const difficultyColors = {
  easy: 'bg-green-100 text-green-800 border-green-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  hard: 'bg-red-100 text-red-800 border-red-200'
};

const subjectColors = {
  Mathematics: 'bg-blue-100 text-blue-800 border-blue-200',
  Science: 'bg-purple-100 text-purple-800 border-purple-200',
  'English Language Arts': 'bg-green-100 text-green-800 border-green-200',
  'Social Studies': 'bg-orange-100 text-orange-800 border-orange-200'
};

export default function DailyChallenge({ studentId }: DailyChallengeProps) {
  const [showChallenge, setShowChallenge] = useState(false);
  const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  
  const queryClient = useQueryClient();

  // Fetch daily challenge
  const { data: challengeData, isLoading: challengeLoading, error: challengeError } = useQuery({
    queryKey: ['daily-challenge', studentId],
    queryFn: async () => {
      const response = await fetch(`/api/daily-challenge/${studentId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch daily challenge');
      }
      return response.json();
    },
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // Fetch EduCoins balance
  const { data: educoinsData } = useQuery({
    queryKey: ['educoins', studentId],
    queryFn: async () => {
      const response = await fetch(`/api/educoins/${studentId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch EduCoins');
      }
      return response.json();
    }
  });

  // Fetch streak
  const { data: streakData } = useQuery({
    queryKey: ['challenge-streak', studentId],
    queryFn: async () => {
      const response = await fetch(`/api/daily-challenge/streak/${studentId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch streak');
      }
      return response.json();
    }
  });

  // Complete challenge mutation
  const completeChallengeMutation = useMutation({
    mutationFn: async ({ challengeId, score, answers }: { challengeId: number; score: number; answers: any }) => {
      const response = await fetch('/api/daily-challenge/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId,
          challengeId,
          score,
          answers
        }),
      });
      if (!response.ok) {
        throw new Error('Failed to complete challenge');
      }
      return response.json();
    },
    onSuccess: (data) => {
      setScore(data.reward);
      setStreak(data.streak || 0);
      setShowResults(true);
      queryClient.invalidateQueries({ queryKey: ['educoins', studentId] });
      queryClient.invalidateQueries({ queryKey: ['challenge-streak', studentId] });
      queryClient.invalidateQueries({ queryKey: ['daily-challenge', studentId] });
    },
  });

  useEffect(() => {
    if (challengeData?.challenge) {
      setCurrentChallenge(challengeData.challenge);
    }
  }, [challengeData]);

  useEffect(() => {
    if (streakData?.streak) {
      setStreak(streakData.streak);
    }
  }, [streakData]);

  const handleStartChallenge = () => {
    setShowChallenge(true);
    setAnswers({});
    setShowResults(false);
    setCurrentStep(0);
  };

  const handleAnswerChange = (questionId: string, answer: any) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const calculateScore = (challenge: Challenge) => {
    if (challenge.content.questions) {
      let correct = 0;
      let total = challenge.content.questions.length;
      
      challenge.content.questions.forEach((question: any) => {
        const userAnswer = answers[question.id];
        if (userAnswer === question.correctAnswer) {
          correct++;
        }
      });
      
      return Math.round((correct / total) * 100);
    }
    
    // For non-quiz challenges, calculate based on completion
    const completedSteps = Object.keys(answers).length;
    const totalSteps = getTotalSteps(challenge);
    return Math.round((completedSteps / totalSteps) * 100);
  };

  const getTotalSteps = (challenge: Challenge) => {
    switch (challenge.challengeType) {
      case 'math_equation_sprint':
        return challenge.content.equations?.length || 6;
      case 'science_experiment_quiz':
        return challenge.content.questions?.length || 4;
      case 'ela_story_builder':
        return 1; // Single story submission
      case 'social_studies_map_quest':
        return challenge.content.locations?.length || 5;
      case 'math_geometry_challenge':
        return challenge.content.geometry?.length || 4;
      case 'science_hypothesis_tester':
        return (challenge.content.hypothesis?.questions?.length || 3) + 1; // +1 for hypothesis
      case 'ela_vocabulary_match':
        return challenge.content.vocabulary?.length || 12;
      case 'social_studies_timeline_sort':
        return challenge.content.timeline?.length || 6;
      case 'math_word_problem_solver':
        return challenge.content.wordProblems?.length || 3;
      case 'science_lab_simulation':
        return (challenge.content.labSimulation?.questions?.length || 3) + 1; // +1 for lab completion
      default:
        return 1;
    }
  };

  const handleSubmitChallenge = () => {
    if (!currentChallenge) return;
    
    const finalScore = calculateScore(currentChallenge);
    completeChallengeMutation.mutate({
      challengeId: currentChallenge.id,
      score: finalScore,
      answers
    });
  };

  const getChallengeIcon = (type: string) => {
    const IconComponent = challengeIcons[type as keyof typeof challengeIcons] || BookOpen;
    return <IconComponent className="w-5 h-5" />;
  };

  const renderChallengeContent = () => {
    if (!currentChallenge) return null;

    switch (currentChallenge.challengeType) {
      case 'math_equation_sprint':
        return renderMathEquations();
      case 'science_experiment_quiz':
        return renderQuizQuestions();
      case 'ela_story_builder':
        return renderStoryBuilder();
      case 'social_studies_map_quest':
        return renderMapQuest();
      case 'math_geometry_challenge':
        return renderGeometryProblems();
      case 'science_hypothesis_tester':
        return renderHypothesisTester();
      case 'ela_vocabulary_match':
        return renderVocabularyMatch();
      case 'social_studies_timeline_sort':
        return renderTimelineSort();
      case 'math_word_problem_solver':
        return renderWordProblems();
      case 'science_lab_simulation':
        return renderLabSimulation();
      default:
        return renderDefaultChallenge();
    }
  };

  const renderMathEquations = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-800">Solve these equations:</h3>
      {currentChallenge?.content.equations?.map((equation: any, index: number) => (
        <div key={equation.id} className="p-4 border rounded-lg bg-slate-50">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium">Equation {index + 1}:</span>
            <Badge variant="outline" className={difficultyColors[equation.difficulty as keyof typeof difficultyColors]}>
              {equation.difficulty}
            </Badge>
          </div>
          <p className="text-xl font-mono mb-3">{equation.equation}</p>
          <Input
            type="number"
            placeholder="Enter your answer"
            value={answers[equation.id] || ''}
            onChange={(e) => handleAnswerChange(equation.id, parseFloat(e.target.value))}
            className="max-w-xs"
          />
        </div>
      ))}
    </div>
  );

  const renderQuizQuestions = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-800">Answer these questions:</h3>
      {currentChallenge?.content.questions?.map((question: any, index: number) => (
        <div key={question.id} className="p-4 border rounded-lg bg-slate-50">
          <div className="mb-3">
            <span className="font-medium">Question {index + 1}:</span>
            <p className="text-slate-700 mt-1">{question.question}</p>
          </div>
          {question.type === 'multiple-choice' && question.options && (
            <div className="space-y-2">
              {question.options.map((option: string, optIndex: number) => (
                <label key={optIndex} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name={question.id}
                    value={option}
                    checked={answers[question.id] === option}
                    onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                    className="text-blue-600"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          )}
          {question.type === 'short-answer' && (
            <Input
              placeholder="Enter your answer"
              value={answers[question.id] || ''}
              onChange={(e) => handleAnswerChange(question.id, e.target.value)}
            />
          )}
        </div>
      ))}
    </div>
  );

  const renderStoryBuilder = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-800">Write your story:</h3>
      <div className="p-4 border rounded-lg bg-slate-50">
        <p className="text-slate-700 mb-3">{currentChallenge?.content.storyPrompt}</p>
        <Textarea
          placeholder="Write your story here (100-150 words)..."
          value={answers['story'] || ''}
          onChange={(e) => handleAnswerChange('story', e.target.value)}
          className="min-h-[200px]"
        />
        <div className="mt-2 text-sm text-slate-500">
          Word count: {(answers['story'] || '').split(' ').filter((word: string) => word.length > 0).length}/150
        </div>
      </div>
    </div>
  );

  const renderMapQuest = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-800">Explore these locations:</h3>
      {currentChallenge?.content.locations?.map((location: any, index: number) => (
        <div key={location.id} className="p-4 border rounded-lg bg-slate-50">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-4 h-4 text-red-500" />
            <span className="font-medium">{location.name}</span>
          </div>
          <p className="text-slate-700 mb-2">{location.description}</p>
          <div className="space-y-1">
            {location.facts.map((fact: string, factIndex: number) => (
              <div key={factIndex} className="flex items-start gap-2">
                <Star className="w-3 h-3 text-yellow-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-slate-600">{fact}</span>
              </div>
            ))}
          </div>
          <Input
            placeholder="What did you learn about this location?"
            value={answers[location.id] || ''}
            onChange={(e) => handleAnswerChange(location.id, e.target.value)}
            className="mt-3"
          />
        </div>
      ))}
    </div>
  );

  const renderGeometryProblems = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-800">Solve these geometry problems:</h3>
      {currentChallenge?.content.geometry?.map((problem: any, index: number) => (
        <div key={problem.id} className="p-4 border rounded-lg bg-slate-50">
          <div className="mb-3">
            <span className="font-medium">Problem {index + 1}:</span>
            <p className="text-slate-700 mt-1">{problem.problem}</p>
            {problem.formula && (
              <p className="text-sm text-blue-600 mt-1">Formula: {problem.formula}</p>
            )}
          </div>
          <Input
            type="number"
            placeholder="Enter your answer"
            value={answers[problem.id] || ''}
            onChange={(e) => handleAnswerChange(problem.id, parseFloat(e.target.value))}
            className="max-w-xs"
          />
        </div>
      ))}
    </div>
  );

  const renderHypothesisTester = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-800">Test this hypothesis:</h3>
      <div className="p-4 border rounded-lg bg-blue-50">
        <h4 className="font-medium text-blue-800 mb-2">Scenario:</h4>
        <p className="text-blue-700 mb-3">{currentChallenge?.content.hypothesis?.scenario}</p>
        <h4 className="font-medium text-blue-800 mb-2">Hypothesis:</h4>
        <p className="text-blue-700 mb-3">{currentChallenge?.content.hypothesis?.hypothesis}</p>
        <div className="mb-3">
          <h4 className="font-medium text-blue-800 mb-2">Variables:</h4>
          <ul className="list-disc list-inside text-blue-700">
            {currentChallenge?.content.hypothesis?.variables?.map((variable: string, index: number) => (
              <li key={index}>{variable}</li>
            ))}
          </ul>
        </div>
      </div>
      {currentChallenge?.content.hypothesis?.questions?.map((question: any, index: number) => (
        <div key={question.id} className="p-4 border rounded-lg bg-slate-50">
          <div className="mb-3">
            <span className="font-medium">Question {index + 1}:</span>
            <p className="text-slate-700 mt-1">{question.question}</p>
          </div>
          {question.type === 'multiple-choice' && question.options && (
            <div className="space-y-2">
              {question.options.map((option: string, optIndex: number) => (
                <label key={optIndex} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name={question.id}
                    value={option}
                    checked={answers[question.id] === option}
                    onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                    className="text-blue-600"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const renderVocabularyMatch = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-800">Match vocabulary words:</h3>
      {currentChallenge?.content.vocabulary?.map((vocab: any, index: number) => (
        <div key={vocab.id} className="p-4 border rounded-lg bg-slate-50">
          <div className="mb-3">
            <span className="font-medium">Word {index + 1}:</span>
            <p className="text-lg font-semibold text-blue-600">{vocab.word}</p>
            <p className="text-sm text-slate-600 italic">{vocab.partOfSpeech}</p>
          </div>
          <p className="text-slate-700 mb-2">{vocab.definition}</p>
          <p className="text-sm text-slate-600 mb-3">Example: {vocab.example}</p>
          <Input
            placeholder="Write a sentence using this word"
            value={answers[vocab.id] || ''}
            onChange={(e) => handleAnswerChange(vocab.id, e.target.value)}
          />
        </div>
      ))}
    </div>
  );

  const renderTimelineSort = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-800">Sort these events chronologically:</h3>
      <div className="space-y-3">
        {currentChallenge?.content.timeline?.map((event: any, index: number) => (
          <div key={event.id} className="p-4 border rounded-lg bg-slate-50">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium">Event {index + 1}:</span>
              <Select value={answers[event.id] || ''} onValueChange={(value) => handleAnswerChange(event.id, value)}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Order" />
                </SelectTrigger>
                <SelectContent>
                  {currentChallenge?.content.timeline?.map((_: any, orderIndex: number) => (
                    <SelectItem key={orderIndex} value={orderIndex.toString()}>
                      {orderIndex + 1}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="text-slate-700 mb-1">{event.event}</p>
            <p className="text-sm text-slate-600 mb-2">{event.date}</p>
            <p className="text-sm text-slate-600">{event.description}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const renderWordProblems = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-800">Solve these word problems:</h3>
      {currentChallenge?.content.wordProblems?.map((problem: any, index: number) => (
        <div key={problem.id} className="p-4 border rounded-lg bg-slate-50">
          <div className="mb-3">
            <span className="font-medium">Problem {index + 1}:</span>
            <p className="text-slate-700 mt-1">{problem.problem}</p>
          </div>
          <Input
            type="number"
            placeholder="Enter your answer"
            value={answers[problem.id] || ''}
            onChange={(e) => handleAnswerChange(problem.id, parseFloat(e.target.value))}
            className="max-w-xs"
          />
          <div className="mt-2">
            <details className="text-sm">
              <summary className="cursor-pointer text-blue-600">Show solution steps</summary>
              <div className="mt-2 space-y-1">
                {problem.steps.map((step: string, stepIndex: number) => (
                  <p key={stepIndex} className="text-slate-600">Step {stepIndex + 1}: {step}</p>
                ))}
              </div>
            </details>
          </div>
        </div>
      ))}
    </div>
  );

  const renderLabSimulation = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-800">Complete this lab simulation:</h3>
      <div className="p-4 border rounded-lg bg-purple-50">
        <h4 className="font-medium text-purple-800 mb-2">{currentChallenge?.content.labSimulation?.title}</h4>
        <p className="text-purple-700 mb-3">{currentChallenge?.content.labSimulation?.description}</p>
        
        <div className="mb-4">
          <h5 className="font-medium text-purple-800 mb-2">Materials:</h5>
          <ul className="list-disc list-inside text-purple-700">
            {currentChallenge?.content.labSimulation?.materials?.map((material: string, index: number) => (
              <li key={index}>{material}</li>
            ))}
          </ul>
        </div>
        
        <div className="mb-4">
          <h5 className="font-medium text-purple-800 mb-2">Procedure:</h5>
          <ol className="list-decimal list-inside text-purple-700">
            {currentChallenge?.content.labSimulation?.procedure?.map((step: string, index: number) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </div>
        
        <div className="mb-4">
          <h5 className="font-medium text-purple-800 mb-2">Observations:</h5>
          <ul className="list-disc list-inside text-purple-700">
            {currentChallenge?.content.labSimulation?.observations?.map((observation: string, index: number) => (
              <li key={index}>{observation}</li>
            ))}
          </ul>
        </div>
      </div>
      
      {currentChallenge?.content.labSimulation?.questions?.map((question: any, index: number) => (
        <div key={question.id} className="p-4 border rounded-lg bg-slate-50">
          <div className="mb-3">
            <span className="font-medium">Question {index + 1}:</span>
            <p className="text-slate-700 mt-1">{question.question}</p>
          </div>
          {question.type === 'multiple-choice' && question.options && (
            <div className="space-y-2">
              {question.options.map((option: string, optIndex: number) => (
                <label key={optIndex} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name={question.id}
                    value={option}
                    checked={answers[question.id] === option}
                    onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                    className="text-blue-600"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const renderDefaultChallenge = () => (
    <div className="text-center py-8">
      <p className="text-slate-500">Challenge content not available.</p>
    </div>
  );

  if (challengeLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-500" />
            Daily Challenge
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <span className="ml-2 text-slate-600">Loading your challenge...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (challengeError) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-500" />
            Daily Challenge
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-red-500 mb-4">Failed to load daily challenge.</p>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!challengeData?.challenge) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-500" />
            Daily Challenge
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-slate-500">No challenge available today.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const challenge = challengeData.challenge;

  if (showResults) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-6 h-6 text-yellow-500" />
            Challenge Complete!
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="mb-6">
              <div className="text-4xl font-bold text-green-600 mb-2">{score}%</div>
              <p className="text-slate-600">Great job!</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Coins className="w-5 h-5 text-yellow-500" />
                  <span className="font-medium">Earned</span>
                </div>
                <div className="text-2xl font-bold text-green-600">{score} EduCoins</div>
              </div>
              
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-5 h-5 text-blue-500" />
                  <span className="font-medium">Streak</span>
                </div>
                <div className="text-2xl font-bold text-blue-600">{streak} days</div>
              </div>
            </div>
            
            <Button onClick={() => setShowResults(false)}>Continue</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (showChallenge && currentChallenge) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {getChallengeIcon(currentChallenge.challengeType)}
            {currentChallenge.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Badge className={subjectColors[currentChallenge.subject as keyof typeof subjectColors]}>
                {currentChallenge.subject}
              </Badge>
              <Badge className={difficultyColors[currentChallenge.difficulty as keyof typeof difficultyColors]}>
                {currentChallenge.difficulty}
              </Badge>
              <div className="flex items-center gap-1 text-slate-500">
                <Clock className="w-4 h-4" />
                <span className="text-sm">{currentChallenge.estimatedTime}</span>
              </div>
            </div>
            
            <p className="text-slate-700 mb-4">{currentChallenge.description}</p>
            <p className="text-sm text-slate-600 mb-6">{currentChallenge.instructions}</p>
            
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Progress</span>
                <span className="text-sm text-slate-500">
                  {Object.keys(answers).length} / {getTotalSteps(currentChallenge)} completed
                </span>
              </div>
              <Progress 
                value={(Object.keys(answers).length / getTotalSteps(currentChallenge)) * 100} 
                className="h-2"
              />
            </div>
          </div>
          
          {renderChallengeContent()}
          
          <div className="flex gap-3 mt-6">
            <Button variant="outline" onClick={() => setShowChallenge(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmitChallenge}
              disabled={completeChallengeMutation.isPending}
              className="flex-1"
            >
              {completeChallengeMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Submitting...
                </>
              ) : (
                'Submit Challenge'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-500" />
          Daily Challenge
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            {getChallengeIcon(challenge.challengeType)}
            <div>
              <h3 className="font-semibold text-slate-800">{challenge.title}</h3>
              <p className="text-sm text-slate-600">{challenge.description}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 mb-6">
            <Badge className={subjectColors[challenge.subject as keyof typeof subjectColors]}>
              {challenge.subject}
            </Badge>
            <Badge className={difficultyColors[challenge.difficulty as keyof typeof difficultyColors]}>
              {challenge.difficulty}
            </Badge>
            <div className="flex items-center gap-1 text-slate-500">
              <Clock className="w-4 h-4" />
              <span className="text-sm">{challenge.estimatedTime}</span>
            </div>
            <div className="flex items-center gap-1 text-slate-500">
              <Coins className="w-4 h-4" />
              <span className="text-sm">{challenge.rewardCoins} EduCoins</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-blue-500" />
                <span className="font-medium">Current Streak</span>
              </div>
              <div className="text-2xl font-bold text-blue-600">{streak} days</div>
            </div>
            
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Coins className="w-4 h-4 text-green-500" />
                <span className="font-medium">EduCoins</span>
              </div>
              <div className="text-2xl font-bold text-green-600">{educoinsData?.balance || 0}</div>
            </div>
          </div>
          
          <div className="mb-6">
            <h4 className="font-medium text-slate-800 mb-2">Learning Objectives:</h4>
            <ul className="space-y-1">
              {(challenge.learningObjectives || []).map((objective: string, index: number) => (
                <li key={index} className="flex items-start gap-2 text-sm text-slate-600">
                  <Target className="w-3 h-3 text-blue-500 mt-0.5 flex-shrink-0" />
                  {objective}
                </li>
              ))}
            </ul>
          </div>
        </div>
        
        <Button onClick={handleStartChallenge} className="w-full">
          <Play className="w-4 h-4 mr-2" />
          Start Challenge
        </Button>
      </CardContent>
    </Card>
  );
} 