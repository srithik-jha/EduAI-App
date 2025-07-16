import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useAccessibility } from './AccessibilityProvider';
import AccessibleButton from './AccessibleButton';
import AccessibleInput from './AccessibleInput';
import { 
  Play, 
  Pause, 
  Volume2, 
  Mic, 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  ArrowLeft,
  RotateCcw
} from 'lucide-react';

interface QuizQuestion {
  id: string;
  question: string;
  type: 'multiple-choice' | 'true-false' | 'text' | 'speech';
  options?: string[];
  correctAnswer: string | string[];
  explanation?: string;
  points: number;
}

interface AccessibleQuizProps {
  questions: QuizQuestion[];
  onComplete: (results: QuizResult[]) => void;
  title?: string;
  description?: string;
  timeLimit?: number; // in minutes
}

interface QuizResult {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  points: number;
  timeSpent: number;
}

export default function AccessibleQuiz({
  questions,
  onComplete,
  title = 'Quiz',
  description = 'Test your knowledge',
  timeLimit,
}: AccessibleQuizProps) {
  const { settings, speak, stopSpeaking, isSpeaking, t } = useAccessibility();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<QuizResult[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(timeLimit ? timeLimit * 60 : null);
  const [isReadingQuestion, setIsReadingQuestion] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];

  // Timer effect
  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev && prev <= 1) {
          handleComplete();
          return 0;
        }
        return prev ? prev - 1 : null;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining]);

  // Auto-read question when it changes
  useEffect(() => {
    if (settings.ttsEnabled && currentQuestion) {
      readQuestion();
    }
  }, [currentQuestionIndex, settings.ttsEnabled]);

  const readQuestion = () => {
    if (!currentQuestion) return;

    setIsReadingQuestion(true);
    const questionText = `${currentQuestion.question}`;
    speak(questionText, { rate: settings.ttsRate * 0.8 }); // Slightly slower for questions

    // Stop reading after a delay
    setTimeout(() => {
      setIsReadingQuestion(false);
    }, 5000);
  };

  const stopReading = () => {
    stopSpeaking();
    setIsReadingQuestion(false);
  };

  const handleAnswer = (answer: string) => {
    setUserAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: answer
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleComplete = () => {
    const quizResults: QuizResult[] = questions.map(question => {
      const userAnswer = userAnswers[question.id] || '';
      const isCorrect = Array.isArray(question.correctAnswer)
        ? question.correctAnswer.includes(userAnswer)
        : userAnswer.toLowerCase() === question.correctAnswer.toLowerCase();

      return {
        questionId: question.id,
        userAnswer,
        isCorrect,
        points: isCorrect ? question.points : 0,
        timeSpent: 0, // Could track individual question time
      };
    });

    setResults(quizResults);
    setIsComplete(true);
    onComplete(quizResults);
  };

  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setResults([]);
    setIsComplete(false);
    setTimeRemaining(timeLimit ? timeLimit * 60 : null);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isComplete) {
    const totalPoints = results.reduce((sum, result) => sum + result.points, 0);
    const maxPoints = questions.reduce((sum, question) => sum + question.points, 0);
    const correctAnswers = results.filter(result => result.isCorrect).length;

    return (
      <Card>
        <CardHeader>
          <CardTitle>Quiz Complete!</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-slate-800 mb-2">
                Great job completing the quiz!
              </h2>
              <p className="text-slate-600">
                You answered {correctAnswers} out of {questions.length} questions correctly.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{correctAnswers}</div>
                <div className="text-sm text-green-600">Correct Answers</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{totalPoints}</div>
                <div className="text-sm text-blue-600">Points Earned</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {Math.round((totalPoints / maxPoints) * 100)}%
                </div>
                <div className="text-sm text-purple-600">Score</div>
              </div>
            </div>

            <div className="flex justify-center">
              <Button onClick={handleRestart}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Restart Quiz
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Progress 
                value={((currentQuestionIndex + 1) / questions.length) * 100} 
                className="w-32"
              />
              <span className="text-sm text-slate-600">
                {currentQuestionIndex + 1} of {questions.length}
              </span>
            </div>
            {timeRemaining !== null && (
              <Badge variant="outline" className="text-sm">
                Time: {formatTime(timeRemaining)}
              </Badge>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <h3 className="text-lg font-semibold text-slate-800">
                {currentQuestion.question}
              </h3>
              <div className="flex items-center gap-2">
                {isReadingQuestion ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={stopReading}
                  >
                    <Pause className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={readQuestion}
                  >
                    <Volume2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {currentQuestion.type === 'multiple-choice' && currentQuestion.options && (
                <div className="space-y-2">
                  {currentQuestion.options.map((option, index) => (
                    <Button
                      key={index}
                      variant={userAnswers[currentQuestion.id] === option ? 'default' : 'outline'}
                      className="w-full justify-start"
                      onClick={() => handleAnswer(option)}
                    >
                      <span className="font-medium mr-2">{String.fromCharCode(65 + index)}.</span>
                      {option}
                    </Button>
                  ))}
                </div>
              )}

              {currentQuestion.type === 'true-false' && (
                <div className="space-y-2">
                  <Button
                    variant={userAnswers[currentQuestion.id] === 'true' ? 'default' : 'outline'}
                    className="w-full justify-start"
                    onClick={() => handleAnswer('true')}
                  >
                    <span className="font-medium mr-2">A.</span>
                    True
                  </Button>
                  <Button
                    variant={userAnswers[currentQuestion.id] === 'false' ? 'default' : 'outline'}
                    className="w-full justify-start"
                    onClick={() => handleAnswer('false')}
                  >
                    <span className="font-medium mr-2">B.</span>
                    False
                  </Button>
                </div>
              )}

              {currentQuestion.type === 'text' && (
                <AccessibleInput
                  placeholder="Type your answer here..."
                  value={userAnswers[currentQuestion.id] || ''}
                  onChange={(e) => handleAnswer(e.target.value)}
                  enableSpeechInput={true}
                  onSpeechResult={handleAnswer}
                />
              )}

              {currentQuestion.type === 'speech' && (
                <div className="space-y-2">
                  <AccessibleInput
                    placeholder="Your answer will appear here..."
                    value={userAnswers[currentQuestion.id] || ''}
                    enableSpeechInput={true}
                    onSpeechResult={handleAnswer}
                  />
                  <p className="text-sm text-slate-600">
                    Click the microphone button and speak your answer clearly.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            <Button
              onClick={handleNext}
              disabled={!userAnswers[currentQuestion.id]}
            >
              {currentQuestionIndex === questions.length - 1 ? (
                <>
                  Complete
                  <CheckCircle className="w-4 h-4 ml-2" />
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
} 