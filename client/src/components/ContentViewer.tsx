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
  Target, Star, Trophy, XCircle, RotateCcw, Presentation,
  ChevronRight, ChevronLeft, List, Maximize2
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
  correctAnswer?: string | number | boolean;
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
  [key: string]: string | number | boolean | string[];
}

interface Slide {
  type: 'title' | 'lesson-step' | 'quiz-intro' | 'quiz-question' | 'assignment-intro' | 'assignment-work' | 'summary';
  title?: string;
  subtitle?: string;
  stepIndex?: number;
  questionIndex?: number;
  step?: string;
  duration?: string;
  totalQuestions?: number;
  totalPoints?: number;
  instructions?: string;
  estimatedTime?: string;
  // Question properties
  question?: string;
  options?: string[];
  correctAnswer?: string | number | boolean;
  points?: number;
  explanation?: string;
  // Step properties
  description?: string;
  content?: string;
  activities?: string[];
  interactive?: any;
}

export default function ContentViewer({ content, isOpen, onClose }: ContentViewerProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [userAnswers, setUserAnswers] = useState<UserAnswers>({});
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [timeSpent, setTimeSpent] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [showSlideOverview, setShowSlideOverview] = useState(false);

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
      setCurrentSlide(0);
      setUserAnswers({});
      setScore(0);
      setShowResults(false);
      setTimeSpent(0);
      setIsCompleted(false);
      setShowSlideOverview(false);
    }
  }, [isOpen]);

  if (!content || !isOpen) return null;

  const slides = content.content.outline || [];
  const questions = content.content.questions || [];

  // Create slideshow structure
  const allSlides: Slide[] = [];
  
  if (content.type === 'lesson') {
    // Add title slide
    allSlides.push({
      type: 'title',
      title: content.content.title,
      subtitle: `${content.subject} • ${content.gradeLevel || 'All Grades'}`,
      estimatedTime: content.content.estimatedTime
    });
    
    // Add each lesson step as a slide
    slides.forEach((step, index) => {
      allSlides.push({
        type: 'lesson-step',
        stepIndex: index,
        ...step
      });
    });
    
    // Add summary slide
    allSlides.push({
      type: 'summary',
      title: 'Lesson Complete!',
      subtitle: 'Great job on completing this lesson'
    });
  } else if (content.type === 'quiz') {
    // Add quiz intro slide
    allSlides.push({
      type: 'quiz-intro',
      title: content.content.title,
      totalQuestions: questions.length,
      totalPoints: content.content.totalPoints
    });
    
    // Add each question as a slide
    questions.forEach((question, index) => {
      const { type: questionType, ...questionProps } = question;
      allSlides.push({
        type: 'quiz-question',
        questionIndex: index,
        ...questionProps
      });
    });
  } else if (content.type === 'assignment') {
    // Add assignment slides
    allSlides.push({
      type: 'assignment-intro',
      title: content.content.title,
      instructions: content.content.instructions || content.content.description
    });
    
    allSlides.push({
      type: 'assignment-work',
      title: 'Your Assignment Response'
    });
  }

  const totalSlides = allSlides.length;
  const progress = totalSlides > 0 ? ((currentSlide + 1) / totalSlides) * 100 : 0;

  const getContentIcon = () => {
    switch (content.type) {
      case 'lesson': return <BookOpen className="w-5 h-5" />;
      case 'quiz': return <Brain className="w-5 h-5" />;
      case 'assignment': return <PenTool className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  const handleNext = () => {
    if (currentSlide < totalSlides - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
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

  const handleAnswerChange = (questionIndex: number, answer: string | number | boolean) => {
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

  const renderSlideOverview = () => (
    <div className="grid grid-cols-4 gap-2 p-4 bg-slate-50 rounded-lg">
      {allSlides.map((slide, index) => (
        <Button
          key={index}
          variant={index === currentSlide ? "default" : "outline"}
          size="sm"
          onClick={() => {
            setCurrentSlide(index);
            setShowSlideOverview(false);
          }}
          className="h-12 flex flex-col items-center justify-center text-xs"
        >
          <div className="w-full truncate">
            {slide.type === 'title' && 'Title'}
            {slide.type === 'lesson-step' && `Step ${(slide.stepIndex ?? 0) + 1}`}
            {slide.type === 'quiz-intro' && 'Quiz Intro'}
            {slide.type === 'quiz-question' && `Q${(slide.questionIndex ?? 0) + 1}`}
            {slide.type === 'assignment-intro' && 'Instructions'}
            {slide.type === 'assignment-work' && 'Work'}
            {slide.type === 'summary' && 'Summary'}
          </div>
          <div className="text-xs opacity-70">
            {index + 1}/{totalSlides}
          </div>
        </Button>
      ))}
    </div>
  );

  const renderCurrentSlide = () => {
    if (showResults) return renderResults();
    if (currentSlide >= totalSlides) return null;

    const slide = allSlides[currentSlide];

    switch (slide.type) {
      case 'title':
        return (
          <div className="text-center space-y-8 py-12">
            <div className="space-y-4">
              <div className="mx-auto w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
                {getContentIcon()}
                <span className="text-2xl ml-2">{getContentIcon()}</span>
              </div>
              <h1 className="text-4xl font-bold text-slate-800">{slide.title}</h1>
              <p className="text-xl text-slate-600">{slide.subtitle}</p>
              {slide.estimatedTime && (
                <Badge variant="outline" className="text-lg px-4 py-2">
                  <Clock className="w-4 h-4 mr-2" />
                  {slide.estimatedTime}
                </Badge>
              )}
            </div>
            <div className="flex justify-center">
              <Button size="lg" onClick={handleNext}>
                <Play className="w-5 h-5 mr-2" />
                Start Lesson
              </Button>
            </div>
          </div>
        );

      case 'lesson-step':
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Badge variant="outline" className="mb-4">
                Step {(slide.stepIndex ?? 0) + 1} of {slides.length}
              </Badge>
              <h2 className="text-3xl font-bold text-slate-800 mb-2">{slide.step}</h2>
              <Badge variant="secondary">{slide.duration}</Badge>
            </div>

            <Card className="border-2 border-blue-200">
              <CardContent className="p-8">
                <div className="space-y-6">
                  <div className="text-center">
                    <p className="text-lg text-slate-700 leading-relaxed">{slide.description}</p>
                  </div>

                  {slide.content && (
                    <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                      <h3 className="font-semibold text-blue-800 mb-3 flex items-center">
                        <BookOpen className="w-5 h-5 mr-2" />
                        Lesson Content
                      </h3>
                      <p className="text-blue-700 leading-relaxed">{slide.content}</p>
                    </div>
                  )}

                  {slide.activities && slide.activities.length > 0 && (
                    <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                      <h3 className="font-semibold text-green-800 mb-4 flex items-center">
                        <Target className="w-5 h-5 mr-2" />
                        Activities
                      </h3>
                      <div className="grid gap-3">
                        {slide.activities.map((activity, idx) => (
                          <div key={idx} className="flex items-center p-3 bg-white rounded-lg border">
                            <CheckCircle className="w-5 h-5 text-green-600 mr-3 flex-shrink-0" />
                            <span className="text-green-700">{activity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {slide.interactive && (
                    <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
                      <h3 className="font-semibold text-purple-800 mb-3 flex items-center">
                        <Brain className="w-5 h-5 mr-2" />
                        Interactive Element
                      </h3>
                      <p className="text-purple-700">{slide.interactive.description || "Interactive content available"}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'quiz-intro':
        return (
          <div className="text-center space-y-8 py-12">
            <div className="mx-auto w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center">
              <Brain className="w-10 h-10 text-purple-600" />
            </div>
            <div className="space-y-4">
              <h1 className="text-4xl font-bold text-slate-800">{slide.title}</h1>
              <div className="flex justify-center space-x-6">
                <Badge variant="outline" className="text-lg px-4 py-2">
                  <Target className="w-4 h-4 mr-2" />
                  {slide.totalQuestions} Questions
                </Badge>
                {slide.totalPoints && (
                  <Badge variant="outline" className="text-lg px-4 py-2">
                    <Star className="w-4 h-4 mr-2" />
                    {slide.totalPoints} Points
                  </Badge>
                )}
              </div>
            </div>
            <Button size="lg" onClick={handleNext}>
              <Play className="w-5 h-5 mr-2" />
              Begin Quiz
            </Button>
          </div>
        );

      case 'quiz-question':
        const questionIndex = slide.questionIndex ?? 0;
        const question = questions[questionIndex];
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Badge variant="outline" className="mb-4">
                Question {questionIndex + 1} of {questions.length}
              </Badge>
              <div className="flex justify-center">
                <Badge variant="secondary">{question.points} points</Badge>
              </div>
            </div>

            <Card className="border-2 border-purple-200">
              <CardHeader>
                <CardTitle className="text-2xl text-center text-slate-800">
                  {question.question}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {question.type === 'multiple-choice' && question.options && (
                  <RadioGroup 
                    value={userAnswers[`question-${questionIndex}`]?.toString()} 
                    onValueChange={(value) => handleAnswerChange(questionIndex, parseInt(value))}
                    className="space-y-4"
                  >
                    {question.options.map((option: string, optionIndex: number) => (
                      <div key={optionIndex} className="flex items-center space-x-3 p-4 rounded-lg border-2 hover:bg-slate-50 transition-colors">
                        <RadioGroupItem value={optionIndex.toString()} id={`q${questionIndex}-option${optionIndex}`} />
                        <Label htmlFor={`q${questionIndex}-option${optionIndex}`} className="flex-1 cursor-pointer text-lg">
                          <span className="font-bold mr-3 text-purple-600">{String.fromCharCode(65 + optionIndex)}.</span>
                          {option}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                )}

                {question.type === 'true-false' && (
                  <RadioGroup 
                    value={userAnswers[`question-${questionIndex}`]?.toString()} 
                    onValueChange={(value) => handleAnswerChange(questionIndex, value === 'true')}
                    className="space-y-4"
                  >
                    <div className="flex items-center space-x-3 p-4 rounded-lg border-2 hover:bg-slate-50">
                      <RadioGroupItem value="true" id={`q${questionIndex}-true`} />
                      <Label htmlFor={`q${questionIndex}-true`} className="cursor-pointer text-lg font-medium">True</Label>
                    </div>
                    <div className="flex items-center space-x-3 p-4 rounded-lg border-2 hover:bg-slate-50">
                      <RadioGroupItem value="false" id={`q${questionIndex}-false`} />
                      <Label htmlFor={`q${questionIndex}-false`} className="cursor-pointer text-lg font-medium">False</Label>
                    </div>
                  </RadioGroup>
                )}

                {question.type === 'short-answer' && (
                  <Input 
                    placeholder="Enter your answer..." 
                    value={String(userAnswers[`question-${questionIndex}`] || '')} 
                    onChange={(e) => handleAnswerChange(questionIndex, e.target.value)}
                    className="text-lg p-4" 
                  />
                )}

                {question.type === 'essay' && (
                  <Textarea 
                    placeholder="Write your essay here..." 
                    rows={8} 
                    value={String(userAnswers[`question-${questionIndex}`] || '')} 
                    onChange={(e) => handleAnswerChange(questionIndex, e.target.value)}
                    className="text-lg p-4" 
                  />
                )}
              </CardContent>
            </Card>
          </div>
        );

      case 'assignment-intro':
        return (
          <div className="space-y-8">
            <div className="text-center">
              <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <PenTool className="w-10 h-10 text-green-600" />
              </div>
              <h1 className="text-4xl font-bold text-slate-800 mb-4">{slide.title}</h1>
            </div>
            
            <Card className="border-2 border-green-200">
              <CardContent className="p-8">
                <h3 className="text-xl font-semibold text-green-800 mb-4">Instructions</h3>
                <p className="text-lg text-slate-700 leading-relaxed">{slide.instructions}</p>
              </CardContent>
            </Card>
          </div>
        );

      case 'assignment-work':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-slate-800 mb-4">{slide.title}</h2>
            </div>
            
            <Card>
              <CardContent className="p-6">
                <Label htmlFor="assignment-response" className="text-lg font-medium mb-4 block">Your Response:</Label>
                <Textarea
                  id="assignment-response"
                  placeholder="Write your assignment response here..."
                  rows={12}
                  value={String(userAnswers['assignment-response'] || '')}
                  onChange={(e) => setUserAnswers(prev => ({ ...prev, 'assignment-response': e.target.value }))}
                  className="w-full text-lg p-4"
                />
              </CardContent>
            </Card>
          </div>
        );

      case 'summary':
        return (
          <div className="text-center space-y-8 py-12">
            <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <Trophy className="w-10 h-10 text-green-600" />
            </div>
            <div className="space-y-4">
              <h1 className="text-4xl font-bold text-slate-800">{slide.title}</h1>
              <p className="text-xl text-slate-600">{slide.subtitle}</p>
              <Badge variant="outline" className="text-lg px-4 py-2">
                <Clock className="w-4 h-4 mr-2" />
                Time: {formatTime(timeSpent)}
              </Badge>
            </div>
            <Button size="lg" onClick={handleComplete}>
              <CheckCircle className="w-5 h-5 mr-2" />
              Complete Lesson
            </Button>
          </div>
        );

      default:
        return <div>Unknown slide type</div>;
    }
  };

  const renderResults = () => (
    <div className="text-center space-y-6 p-8">
      <div className="flex justify-center">
        <Trophy className="w-20 h-20 text-yellow-500" />
      </div>

      <div>
        <h3 className="text-3xl font-bold mb-4">
          {content.type === 'lesson' ? 'Lesson Complete!' : 
           content.type === 'quiz' ? 'Quiz Complete!' : 'Assignment Complete!'}
        </h3>

        {content.type === 'quiz' && (
          <div className="space-y-4">
            <div className="text-2xl">
              Your Score: <span className="font-bold text-blue-600">{score}%</span>
            </div>
            <div className="flex justify-center space-x-6 text-slate-600">
              <span>Time: {formatTime(timeSpent)}</span>
              <span>Questions: {questions?.length || 0}</span>
            </div>
          </div>
        )}

        {content.type === 'lesson' && (
          <div className="space-y-2">
            <p className="text-xl">Great job completing the lesson!</p>
            <p className="text-lg">Time spent: <span className="font-semibold">{formatTime(timeSpent)}</span></p>
          </div>
        )}

        {content.type === 'assignment' && (
          <p className="text-xl">Assignment submitted successfully!</p>
        )}
      </div>

      <div className="flex space-x-4 justify-center">
        <Button onClick={() => {
          setShowResults(false);
          setCurrentSlide(0);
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
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center space-x-2">
              <Presentation className="w-5 h-5" />
              <span>{content.title}</span>
              <Badge variant="secondary">{content.type}</Badge>
            </DialogTitle>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-1" />
                <span>{formatTime(timeSpent)}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSlideOverview(!showSlideOverview)}
              >
                <List className="w-4 h-4 mr-1" />
                Slides
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress Bar */}
          {!showResults && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{currentSlide + 1} of {totalSlides} • {Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-3" />
            </div>
          )}

          {/* Slide Overview */}
          {showSlideOverview && !showResults && renderSlideOverview()}

          {/* Main Content */}
          <div className="min-h-[500px]">
            {renderCurrentSlide()}
          </div>

          {/* Navigation */}
          {!showResults && (
            <div className="flex justify-between items-center pt-6 border-t">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentSlide === 0}
                size="lg"
              >
                <ChevronLeft className="w-5 h-5 mr-2" />
                Previous
              </Button>

              <div className="text-sm text-slate-600">
                Slide {currentSlide + 1} of {totalSlides}
              </div>

              <Button 
                onClick={handleNext}
                disabled={content.type === 'quiz' && allSlides[currentSlide]?.type === 'quiz-question' && !userAnswers[`question-${allSlides[currentSlide].questionIndex}`]}
                size="lg"
              >
                {currentSlide === totalSlides - 1 ? (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Complete
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
