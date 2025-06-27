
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
  isOpen: boolean;
  onClose: () => void;
  contentData: ContentData | null;
}

export default function ContentViewer({ isOpen, onClose, contentData }: ContentViewerProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (isOpen && contentData) {
      setCurrentStep(0);
      setAnswers({});
      setShowResults(false);
      setCompleted(false);
    }
  }, [isOpen, contentData]);

  if (!contentData) return null;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'lesson': return BookOpen;
      case 'assignment': return PenTool;
      case 'quiz': return Brain;
      default: return BookOpen;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'lesson': return 'bg-blue-100 text-blue-800';
      case 'assignment': return 'bg-green-100 text-green-800';
      case 'quiz': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const calculateProgress = () => {
    if (contentData.type === 'lesson' && contentData.content.outline) {
      return ((currentStep + 1) / contentData.content.outline.length) * 100;
    } else if (contentData.type === 'quiz' && contentData.content.questions) {
      return ((currentStep + 1) / contentData.content.questions.length) * 100;
    }
    return 0;
  };

  const getScore = () => {
    if (!contentData.content.questions) return 0;
    
    let correct = 0;
    contentData.content.questions.forEach(question => {
      const userAnswer = answers[question.id];
      if (question.type === 'multiple-choice' && userAnswer === question.correctAnswer?.toString()) {
        correct++;
      } else if (question.type === 'true-false' && userAnswer === question.correctAnswer?.toString()) {
        correct++;
      } else if ((question.type === 'short-answer' || question.type === 'essay') && userAnswer?.trim()) {
        correct++;
      }
    });
    return Math.round((correct / contentData.content.questions.length) * 100);
  };

  const handleNext = () => {
    if (contentData.type === 'lesson' && contentData.content.outline) {
      if (currentStep < contentData.content.outline.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        setCompleted(true);
      }
    } else if (contentData.type === 'quiz' && contentData.content.questions) {
      if (currentStep < contentData.content.questions.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        setShowResults(true);
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleRestart = () => {
    setCurrentStep(0);
    setAnswers({});
    setShowResults(false);
    setCompleted(false);
  };

  const renderLessonStep = () => {
    if (!contentData.content.outline) return null;
    
    const step = contentData.content.outline[currentStep];
    
    return (
      <div className="space-y-6">
        <div className="text-center">
          <Badge className={getTypeColor(contentData.type)}>
            Step {currentStep + 1} of {contentData.content.outline.length}
          </Badge>
          <h3 className="text-xl font-semibold mt-2">{step.step}</h3>
          <div className="flex items-center justify-center gap-2 mt-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">{step.duration}</span>
          </div>
        </div>

        <Card>
          <CardContent className="p-6">
            <p className="text-gray-700 mb-4">{step.description}</p>
            
            <div>
              <h4 className="font-semibold mb-2">Activities:</h4>
              <ul className="list-disc list-inside space-y-1">
                {step.activities.map((activity, index) => (
                  <li key={index} className="text-sm text-gray-600">{activity}</li>
                ))}
              </ul>
            </div>

            {step.content && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold mb-2">Content:</h4>
                <p className="text-sm">{step.content}</p>
              </div>
            )}

            {step.interactive && (
              <div className="mt-4 p-4 bg-green-50 rounded-lg">
                <h4 className="font-semibold mb-2">Interactive Element:</h4>
                <p className="text-sm">Interactive activity: {step.interactive.type || 'Activity'}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderQuizQuestion = () => {
    if (!contentData.content.questions) return null;
    
    const question = contentData.content.questions[currentStep];
    const userAnswer = answers[question.id];
    
    return (
      <div className="space-y-6">
        <div className="text-center">
          <Badge className={getTypeColor(contentData.type)}>
            Question {currentStep + 1} of {contentData.content.questions.length}
          </Badge>
          <div className="flex items-center justify-center gap-2 mt-2">
            <Target className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">{question.points} points</span>
          </div>
        </div>

        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">{question.question}</h3>

            {question.type === 'multiple-choice' && question.options && (
              <RadioGroup 
                value={userAnswer || ''} 
                onValueChange={(value) => handleAnswerChange(question.id, value)}
              >
                {question.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50">
                    <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )}

            {question.type === 'true-false' && (
              <RadioGroup 
                value={userAnswer || ''} 
                onValueChange={(value) => handleAnswerChange(question.id, value)}
              >
                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50">
                  <RadioGroupItem value="0" id="true" />
                  <Label htmlFor="true" className="cursor-pointer">True</Label>
                </div>
                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50">
                  <RadioGroupItem value="1" id="false" />
                  <Label htmlFor="false" className="cursor-pointer">False</Label>
                </div>
              </RadioGroup>
            )}

            {question.type === 'short-answer' && (
              <Input
                placeholder="Type your answer here..."
                value={userAnswer || ''}
                onChange={(e) => handleAnswerChange(question.id, e.target.value)}
              />
            )}

            {question.type === 'essay' && (
              <Textarea
                placeholder="Type your essay here..."
                value={userAnswer || ''}
                onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                className="min-h-[120px]"
              />
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderQuizResults = () => {
    if (!contentData.content.questions) return null;
    
    const score = getScore();
    
    return (
      <div className="space-y-6">
        <div className="text-center">
          <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold">{contentData.type === 'quiz' ? 'Quiz' : 'Assignment'} Complete!</h3>
          <div className="text-4xl font-bold text-green-600 mt-2">{score}%</div>
          <p className="text-gray-600">Your final score</p>
        </div>

        <Card>
          <CardContent className="p-6">
            <h4 className="font-semibold mb-4">Review Your Answers:</h4>
            <div className="space-y-4">
              {contentData.content.questions.map((question, index) => {
                const userAnswer = answers[question.id];
                const isCorrect = question.type === 'multiple-choice' 
                  ? userAnswer === question.correctAnswer?.toString()
                  : question.type === 'true-false'
                  ? userAnswer === question.correctAnswer?.toString()
                  : true;

                return (
                  <div key={question.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Question {index + 1}</span>
                      {isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                    
                    <p className="text-sm mb-2">{question.question}</p>
                    
                    {question.options && (
                      <div className="text-sm space-y-1">
                        <p>Your answer: {question.options[parseInt(userAnswer)] || 'No answer'}</p>
                        <p>Correct answer: {question.options[parseInt(question.correctAnswer?.toString() || '0')]}</p>
                      </div>
                    )}
                    
                    <div className="text-sm text-blue-600 bg-blue-50 p-2 rounded mt-2">
                      <strong>Explanation:</strong> {question.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderCompletedLesson = () => {
    return (
      <div className="space-y-6 text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
        <h3 className="text-2xl font-bold">Lesson Complete!</h3>
        <p className="text-gray-600">You've successfully completed this lesson.</p>
        
        <Card>
          <CardContent className="p-6">
            <h4 className="font-semibold mb-2">What you learned:</h4>
            <p className="text-sm text-gray-600">{contentData.content.description}</p>
          </CardContent>
        </Card>
      </div>
    );
  };

  const getCurrentStepData = () => {
    if (contentData.type === 'lesson' && contentData.content.outline) {
      return contentData.content.outline[currentStep];
    } else if (contentData.type === 'quiz' && contentData.content.questions) {
      return contentData.content.questions[currentStep];
    }
    return null;
  };

  const canProceed = () => {
    if (contentData.type === 'quiz' && contentData.content.questions) {
      const question = contentData.content.questions[currentStep];
      return answers[question.id] && answers[question.id].trim() !== '';
    }
    return true;
  };

  const isLastStep = () => {
    if (contentData.type === 'lesson' && contentData.content.outline) {
      return currentStep === contentData.content.outline.length - 1;
    } else if (contentData.type === 'quiz' && contentData.content.questions) {
      return currentStep === contentData.content.questions.length - 1;
    }
    return true;
  };

  const TypeIcon = getTypeIcon(contentData.type);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TypeIcon className="w-5 h-5" />
            {contentData.title}
          </DialogTitle>
          <div className="flex items-center gap-2 mt-2">
            <Badge className={getTypeColor(contentData.type)}>
              {contentData.type.charAt(0).toUpperCase() + contentData.type.slice(1)}
            </Badge>
            <Badge variant="outline">{contentData.subject}</Badge>
            {contentData.gradeLevel && (
              <Badge variant="outline">{contentData.gradeLevel}</Badge>
            )}
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {!completed && !showResults && (
            <Progress value={calculateProgress()} className="w-full" />
          )}

          {contentData.type === 'lesson' && !completed && renderLessonStep()}
          {contentData.type === 'quiz' && !showResults && renderQuizQuestion()}
          {contentData.type === 'quiz' && showResults && renderQuizResults()}
          {contentData.type === 'lesson' && completed && renderCompletedLesson()}

          <div className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0 || completed || showResults}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            <div className="flex gap-2">
              {(completed || showResults) && (
                <Button onClick={handleRestart} variant="outline">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Restart
                </Button>
              )}
              
              {!completed && !showResults && (
                <Button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isLastStep() ? (
                    contentData.type === 'quiz' ? 'Submit Quiz' : 'Complete Lesson'
                  ) : (
                    'Next'
                  )}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
