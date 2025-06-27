import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  ArrowLeft, ArrowRight, CheckCircle, Clock, BookOpen, 
  PenTool, Brain, Play, Pause, Volume2, Eye, Users,
  Target, Star, Trophy, XCircle, RotateCcw
} from "lucide-react";

interface ContentStep {
  step: string;
  duration: string;
  description: string;
  activities: string[];
  content?: string;
  interactive?: any;
}

interface QuizQuestion {
  id: string;
  question: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer' | 'essay';
  options?: string[];
  correctAnswer?: string | number;
  points: number;
  explanation: string;
}

interface ContentData {
  title: string;
  subject: string;
  gradeLevel?: string;
  type: 'lesson' | 'assignment' | 'quiz';
  content: {
    title: string;
    outline?: ContentStep[];
    questions?: QuizQuestion[];
    description?: string;
    instructions?: string;
    totalPoints?: number;
    estimatedTime?: string;
  };
}

interface ContentViewerProps {
  content: ContentData;
  isOpen: boolean;
  onClose: () => void;
}

interface UserAnswers {
  [key: string]: string | number | string[];
}

export default function ContentViewer({ content, isOpen, onClose }: ContentViewerProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [userAnswers, setUserAnswers] = useState<UserAnswers>({});
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [timeSpent, setTimeSpent] = useState(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && isOpen) {
      interval = setInterval(() => {
        setTimeSpent(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setIsActive(true);
      setCurrentStep(0);
      setUserAnswers({});
      setScore(0);
      setShowResults(false);
      setTimeSpent(0);
      setIsCompleted(false);
    }
  }, [isOpen]);

  if (!content || !isOpen) return null;

  const steps = content.content.outline || [];
  const questions = content.content.questions || [];

  const progress =
    content.type === 'lesson'
      ? steps.length > 0 ? ((currentStep + 1) / steps.length) * 100 : 0
      : content.type === 'quiz'
        ? questions.length > 0 ? ((currentStep + 1) / questions.length) * 100 : 0
        : isCompleted ? 100 : 0;

  const isLastStep =
    content.type === 'lesson'
      ? currentStep === steps.length - 1
      : content.type === 'quiz'
        ? currentStep === questions.length - 1
        : true;

  const getContentIcon = () => {
    switch (content.type) {
      case 'lesson': return <BookOpen className="w-5 h-5" />;
      case 'quiz': return <Brain className="w-5 h-5" />;
      case 'assignment': return <PenTool className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  const handleNext = () => {
    if (content.type === 'lesson' && currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else if (content.type === 'quiz' && currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = () => {
    setIsActive(false);
    if (content.type === 'quiz') {
      calculateScore();
    }
    setIsCompleted(true);
    setShowResults(true);
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const calculateScore = () => {
    if (content.type !== 'quiz' || !questions) return;

    let correctAnswers = 0;
    questions.forEach((question, index) => {
      const userAnswer = userAnswers[`question-${index}`];
      if (question.type === 'multiple-choice' && userAnswer === question.correctAnswer) {
        correctAnswers++;
      } else if (question.type === 'true-false' && userAnswer === question.correctAnswer) {
        correctAnswers++;
      }
    });

    const percentage = Math.round((correctAnswers / questions.length) * 100);
    setScore(percentage);
  };

  const handleAnswerChange = (questionIndex: number, answer: string | number) => {
    setUserAnswers(prev => ({
      ...prev,
      [`question-${questionIndex}`]: answer
    }));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderLessonStep = (step: ContentStep, index: number) => (
    <div key={index} className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold flex items-center">
          <Play className="w-5 h-5 mr-2 text-blue-500" />
          {step.step}
        </h3>
        <Badge variant="outline">{step.duration}</Badge>
      </div>

      <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
        <p className="text-gray-700 mb-4">{step.description}</p>

        {step.content && (
          <div className="mb-4 p-4 bg-white rounded-lg border">
            <h4 className="font-medium mb-2">Lesson Content:</h4>
            <p className="text-gray-700">{step.content}</p>
          </div>
        )}

        {step.activities && step.activities.length > 0 && (
          <div>
            <h4 className="font-medium mb-3 flex items-center">
              <Target className="w-4 h-4 mr-2 text-green-500" />
              Interactive Activities:
            </h4>
            <div className="space-y-3">
              {step.activities.map((activity, idx) => (
                <div key={idx} className="flex items-center p-3 bg-white rounded-lg border hover:shadow-sm transition-shadow">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                  <span className="text-gray-700">{activity}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {step.interactive && (
          <div className="mt-4 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border">
            <h4 className="font-medium mb-2 flex items-center">
              <Brain className="w-4 h-4 mr-2 text-purple-500" />
              Interactive Element:
            </h4>
            <p className="text-purple-700">{step.interactive.description || "Interactive content available"}</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderQuizQuestion = (question: QuizQuestion, index: number) => (
    <Card key={index} className="border-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl flex items-center">
            <Brain className="w-5 h-5 mr-2 text-purple-500" />
            Question {index + 1}
          </CardTitle>
          <Badge variant="outline">{question.points} points</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-lg font-medium">{question.question}</p>

        {question.type === 'multiple-choice' && question.options && (
          <RadioGroup 
            value={userAnswers[`question-${index}`]?.toString()} 
            onValueChange={(value) => handleAnswerChange(index, parseInt(value))}
          >
            {question.options.map((option, optionIndex) => (
              <div key={optionIndex} className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <RadioGroupItem value={optionIndex.toString()} id={`q${index}-option${optionIndex}`} />
                <Label htmlFor={`q${index}-option${optionIndex}`} className="flex-1 cursor-pointer">
                  <span className="font-medium mr-2">{String.fromCharCode(65 + optionIndex)}.</span>
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
        )}

        {question.type === 'true-false' && (
          <RadioGroup 
            value={userAnswers[`question-${index}`]?.toString()} 
            onValueChange={(value) => handleAnswerChange(index, value === 'true')}
          >
            <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="true" id={`q${index}-true`} />
              <Label htmlFor={`q${index}-true`} className="cursor-pointer">True</Label>
            </div>
            <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="false" id={`q${index}-false`} />
              <Label htmlFor={`q${index}-false`} className="cursor-pointer">False</Label>
            </div>
          </RadioGroup>
        )}

        {question.type === 'short-answer' && (
          <Input 
            placeholder="Enter your answer..." 
            value={userAnswers[`question-${index}`] || ''} 
            onChange={(e) => handleAnswerChange(index, e.target.value)}
            className="w-full" 
          />
        )}

        {question.type === 'essay' && (
          <Textarea 
            placeholder="Write your essay here..." 
            rows={6} 
            value={userAnswers[`question-${index}`] || ''} 
            onChange={(e) => handleAnswerChange(index, e.target.value)}
            className="w-full" 
          />
        )}

        {question.explanation && userAnswers[`question-${index}`] && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-medium text-blue-800 mb-2">Explanation:</h4>
            <p className="text-blue-700">{question.explanation}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderResults = () => (
    <div className="text-center space-y-6 p-6">
      <div className="flex justify-center">
        <Trophy className="w-16 h-16 text-yellow-500" />
      </div>

      <div>
        <h3 className="text-2xl font-bold mb-2">
          {content.type === 'lesson' ? 'Lesson Complete!' : 
           content.type === 'quiz' ? 'Quiz Complete!' : 'Assignment Complete!'}
        </h3>

        {content.type === 'quiz' && (
          <div className="space-y-2">
            <p className="text-lg">Your Score: <span className="font-bold text-blue-600">{score}%</span></p>
            <div className="flex justify-center">
              <div className="flex space-x-4 text-sm text-gray-600">
                <span>Time: {formatTime(timeSpent)}</span>
                <span>Questions: {questions?.length || 0}</span>
              </div>
            </div>
          </div>
        )}

        {content.type === 'lesson' && (
          <p className="text-lg">Time spent: <span className="font-semibold">{formatTime(timeSpent)}</span></p>
        )}

        {content.type === 'assignment' && (
          <p className="text-lg">Assignment submitted successfully!</p>
        )}
      </div>

      <div className="flex space-x-4 justify-center">
        <Button onClick={() => {
          setShowResults(false);
          setCurrentStep(0);
          setUserAnswers({});
          setScore(0);
          setTimeSpent(0);
          setIsCompleted(false);
          setIsActive(true);
        }}>
          <RotateCcw className="w-4 h-4 mr-2" />
          Restart
        </Button>
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center space-x-2">
              {getContentIcon()}
              <span>{content.title}</span>
              <Badge variant="secondary">{content.type}</Badge>
            </DialogTitle>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-1" />
                <span>{formatTime(timeSpent)}</span>
              </div>
              {content.type === 'quiz' && (
                <div className="flex items-center">
                  <Target className="w-4 h-4 mr-1" />
                  <span>{currentStep + 1}/{questions?.length || 0}</span>
                </div>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {showResults ? renderResults() : (
            <>
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              {/* Content */}
              {content.type === 'lesson' && steps && renderLessonStep(steps[currentStep], currentStep)}
              {content.type === 'quiz' && questions && renderQuizQuestion(questions[currentStep], currentStep)}
              {content.type === 'assignment' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <PenTool className="w-5 h-5 mr-2 text-green-500" />
                      Assignment Instructions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                      <p className="text-gray-700">{content.content.instructions || content.content.description}</p>
                    </div>

                    {content.content.totalPoints && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Star className="w-4 h-4 mr-1" />
                        <span>Total Points: {content.content.totalPoints}</span>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="assignment-response" className="text-base font-medium">Your Response:</Label>
                      <Textarea
                        id="assignment-response"
                        placeholder="Write your assignment response here..."
                        rows={10}
                        value={userAnswers['assignment-response'] || ''}
                        onChange={(e) => setUserAnswers(prev => ({ ...prev, 'assignment-response': e.target.value }))}
                        className="w-full"
                      />
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Navigation */}
              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentStep === 0}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>

                <Button 
                  onClick={handleNext}
                  disabled={content.type === 'quiz' && !userAnswers[`question-${currentStep}`] && questions}
                >
                  {isLastStep ? (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Complete {content.type === 'quiz' ? 'Quiz' : content.type === 'lesson' ? 'Lesson' : 'Assignment'}
                    </>
                  ) : (
                    <>
                      Next
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}